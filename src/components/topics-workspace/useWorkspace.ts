'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import TopicDataService from '@/services/TopicDataService';
import { DOMAIN_OPTIONS, type DomainOption } from '@/config/domain.constants';
import type { QuestionType, TopicResponse } from '@/types/topics';
import { useBookmarkedQuestionIds } from '@/hooks/questions/useBookmarkedQuestionIds';

export interface WorkspaceSection {
  id: string;
  label: string;
}

export interface WorkspaceTopic {
  id: string;
  label: string;
}

export interface WorkspaceQuestion extends QuestionType {
  categories: {
    id: number;
    name: string;
    topic_id: number;
  };
}

export const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const;
export type DifficultyFilter = (typeof DIFFICULTIES)[number];

export function normalizeDifficulty(value?: string | null): string | null {
  return value ? value.trim().toLowerCase() : null;
}

function slugifySection(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

export interface WorkspaceState {
  domain: string;
  domainOption: DomainOption | null;
  sections: WorkspaceSection[];
  sectionsLoading: boolean;
  sectionsError: string | null;
  topics: WorkspaceTopic[];
  topicsLoading: boolean;
  topicsError: string | null;
  activeSectionId: string | null;
  activeSection: WorkspaceSection | null;
  activeTopicId: string | null;
  activeTopic: WorkspaceTopic | null;
  topicDetails: TopicResponse | null;
  topicLoading: boolean;
  topicError: string | null;
  allQuestions: WorkspaceQuestion[];
  questions: WorkspaceQuestion[];
  filteredQuestions: WorkspaceQuestion[];
  difficulty: DifficultyFilter | null;
  bookmarkedOnly: boolean;
  bookmarkedQuestionIds: ReadonlySet<number>;
  setBookmarkedOnly: (bookmarkedOnly: boolean) => void;
  selectedQuestion: WorkspaceQuestion | null;
  selectedIndex: number;
  selectedTopicNumericId: number | null;
  selectedCategoryId: number | null;
  selectedQuestionTopicId: number | null;
  selectSection: (sectionId: string) => void;
  selectTopic: (topicId: string) => void;
  selectQuestion: (question: WorkspaceQuestion, mode?: 'push' | 'replace') => void;
  nextQuestion: () => void;
  previousQuestion: () => void;
  setDifficulty: (difficulty: DifficultyFilter | null) => void;
  retrySections: () => void;
  retryTopics: () => void;
  retryTopic: () => void;
}

export function useWorkspace(domain: string): WorkspaceState {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [sections, setSections] = useState<WorkspaceSection[]>([]);
  const [sectionsLoading, setSectionsLoading] = useState(true);
  const [sectionsError, setSectionsError] = useState<string | null>(null);
  const [sectionsAttempt, setSectionsAttempt] = useState(0);

  const [topicsBySection, setTopicsBySection] = useState<Record<string, WorkspaceTopic[]>>({});
  const [topicsLoadingFor, setTopicsLoadingFor] = useState<string | null>(null);
  const [topicsError, setTopicsError] = useState<string | null>(null);
  const [topicsAttempt, setTopicsAttempt] = useState(0);

  const [topicDetails, setTopicDetails] = useState<TopicResponse | null>(null);
  const [topicLoadingFor, setTopicLoadingFor] = useState<string | null>(null);
  const [topicError, setTopicError] = useState<string | null>(null);
  const [topicAttempt, setTopicAttempt] = useState(0);

  const sectionsCache = useRef<Record<string, WorkspaceSection[]>>({});
  const topicsCache = useRef<Record<string, WorkspaceTopic[]>>({});
  const detailsCache = useRef<Record<string, TopicResponse>>({});

  const domainOption = useMemo(
    () => DOMAIN_OPTIONS.find((option) => option.id === domain) ?? null,
    [domain]
  );

  useEffect(() => {
    if (!domain) return;

    const cached = sectionsCache.current[domain];
    if (cached) {
      setSections(cached);
      setSectionsError(null);
      setSectionsLoading(false);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    setSections([]);
    setSectionsError(null);
    setSectionsLoading(true);

    TopicDataService.getSectionHeaders(domain, controller.signal)
      .then((nextSections) => {
        if (cancelled) return;
        sectionsCache.current[domain] = nextSections;
        setSections(nextSections);
      })
      .catch((error: unknown) => {
        if (cancelled || (error as Error)?.name === 'AbortError') return;
        setSectionsError((error as Error)?.message ?? 'Failed to load sections.');
      })
      .finally(() => {
        if (!cancelled) setSectionsLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [domain, sectionsAttempt]);

  const activeSectionId = useMemo(() => {
    if (sections.length === 0) return null;
    const requested = searchParams.get('category');
    if (!requested) return null;

    const exact = sections.find((section) => section.id === requested);
    if (exact) return exact.id;

    const requestedSlug = requested.replace(/^header-/, '');
    const slugMatch = sections.find(
      (section) => slugifySection(section.label) === requestedSlug
    );
    return slugMatch?.id ?? null;
  }, [searchParams, sections]);

  const activeSection = useMemo(
    () => sections.find((section) => section.id === activeSectionId) ?? null,
    [sections, activeSectionId]
  );

  useEffect(() => {
    if (!activeSection) return;

    const cacheKey = `${domain}:${activeSection.id}`;
    const cached = topicsCache.current[cacheKey];
    if (cached) {
      setTopicsBySection((current) => ({ ...current, [activeSection.id]: cached }));
      setTopicsError(null);
      setTopicsLoadingFor(null);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    setTopicsError(null);
    setTopicsLoadingFor(activeSection.id);

    TopicDataService.getTopicsBySection(domain, activeSection.label, controller.signal)
      .then((nextTopics) => {
        if (cancelled) return;
        topicsCache.current[cacheKey] = nextTopics;
        setTopicsBySection((current) => ({ ...current, [activeSection.id]: nextTopics }));
      })
      .catch((error: unknown) => {
        if (cancelled || (error as Error)?.name === 'AbortError') return;
        setTopicsError((error as Error)?.message ?? 'Failed to load topics.');
      })
      .finally(() => {
        if (!cancelled) setTopicsLoadingFor(null);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [domain, activeSection, topicsAttempt]);

  const topics = useMemo(
    () => (activeSectionId ? topicsBySection[activeSectionId] ?? [] : []),
    [activeSectionId, topicsBySection]
  );

  const activeTopicId = useMemo(() => {
    const requested = searchParams.get('subtopic');
    if (requested && topics.some((topic) => topic.id === requested)) {
      return requested;
    }
    return null;
  }, [searchParams, topics]);

  const activeTopic = useMemo(
    () => topics.find((topic) => topic.id === activeTopicId) ?? null,
    [topics, activeTopicId]
  );

  useEffect(() => {
    if (!activeTopic) {
      setTopicDetails(null);
      setTopicError(null);
      setTopicLoadingFor(null);
      return;
    }

    const cached = detailsCache.current[activeTopic.id];
    if (cached) {
      setTopicDetails(cached);
      setTopicError(null);
      setTopicLoadingFor(null);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    setTopicDetails(null);
    setTopicError(null);
    setTopicLoadingFor(activeTopic.id);

    TopicDataService.getTopicDetails(activeTopic.id, controller.signal)
      .then((details) => {
        if (cancelled) return;
        detailsCache.current[activeTopic.id] = details;
        setTopicDetails(details);
      })
      .catch((error: unknown) => {
        if (cancelled || (error as Error)?.name === 'AbortError') return;
        setTopicError((error as Error)?.message ?? 'Failed to load topic questions.');
      })
      .finally(() => {
        if (!cancelled) setTopicLoadingFor(null);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeTopic, topicAttempt]);

  const allQuestions = useMemo<WorkspaceQuestion[]>(() => {
    if (!topicDetails) return [];

    return topicDetails.categories.flatMap((category) =>
      (category.questions ?? []).map((question) => ({
        ...question,
        categories: {
          id: category.id,
          name: category.name,
          topic_id: category.topic_id ?? topicDetails.topic.id,
        },
      }))
    );
  }, [topicDetails]);

  const difficultyParam = searchParams.get('difficulty');
  const difficulty: DifficultyFilter | null = DIFFICULTIES.includes(
    (difficultyParam ?? '') as DifficultyFilter
  )
    ? (difficultyParam as DifficultyFilter)
    : null;

  const bookmarkedQuestionIds = useBookmarkedQuestionIds();
  const bookmarkedOnly = searchParams.get('bookmarked') === '1';

  const filteredQuestions = useMemo(() => {
    const byDifficulty = difficulty
      ? allQuestions.filter(
          (question) => normalizeDifficulty(question.difficulty) === difficulty
        )
      : allQuestions;
    return bookmarkedOnly
      ? byDifficulty.filter((question) => bookmarkedQuestionIds.has(question.id))
      : byDifficulty;
  }, [allQuestions, difficulty, bookmarkedOnly, bookmarkedQuestionIds]);

  const selectedQuestionId = useMemo(() => {
    const raw = searchParams.get('q');
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  }, [searchParams]);

  const selectedQuestion = useMemo(
    () => allQuestions.find((question) => question.id === selectedQuestionId) ?? null,
    [allQuestions, selectedQuestionId]
  );

  const selectedIndex = selectedQuestion
    ? allQuestions.findIndex((question) => question.id === selectedQuestion.id)
    : -1;

  const selectedTopicNumericId = useMemo(() => {
    if (!activeTopic) return null;
    const parsed = Number(activeTopic.id.replace('topic-', ''));
    return Number.isFinite(parsed) ? parsed : null;
  }, [activeTopic]);

  const selectedCategoryId =
    selectedQuestion?.categories?.id ?? selectedQuestion?.category_id ?? null;
  const selectedQuestionTopicId =
    selectedQuestion?.topic_id ?? selectedTopicNumericId ?? null;

  const updateSearch = useCallback(
    (
      mutate: (params: URLSearchParams) => void,
      mode: 'push' | 'replace' = 'push'
    ) => {
      const params = new URLSearchParams(searchParams.toString());
      mutate(params);
      const query = params.toString();
      const url = query ? `${pathname}?${query}` : pathname;
      router[mode](url, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const selectSection = useCallback(
    (sectionId: string) => {
      updateSearch((params) => {
        params.set('category', sectionId);
        params.delete('subtopic');
        params.delete('q');
        params.delete('categoryId');
      });
    },
    [updateSearch]
  );

  const selectTopic = useCallback(
    (topicId: string) => {
      updateSearch((params) => {
        if (activeSectionId) params.set('category', activeSectionId);
        params.set('subtopic', topicId);
        params.delete('q');
        params.delete('categoryId');
      });
    },
    [activeSectionId, updateSearch]
  );

  const selectQuestion = useCallback(
    (question: WorkspaceQuestion, mode: 'push' | 'replace' = 'push') => {
      updateSearch((params) => {
        params.set('q', String(question.id));
        if (question.categories?.id) {
          params.set('categoryId', String(question.categories.id));
        }
      }, mode);
    },
    [updateSearch]
  );

  const autoSelectQuestion = useCallback(() => {
    if (!activeTopic || topicLoadingFor || allQuestions.length === 0) return;
    if (selectedQuestion) return;
    selectQuestion(allQuestions[0]!, 'replace');
  }, [activeTopic, allQuestions, selectQuestion, selectedQuestion, topicLoadingFor]);

  useEffect(() => {
    autoSelectQuestion();
  }, [autoSelectQuestion]);

  const nextQuestion = useCallback(() => {
    if (allQuestions.length === 0) return;
    const nextIndex = selectedIndex < 0 ? 0 : selectedIndex + 1;
    if (nextIndex < allQuestions.length) {
      selectQuestion(allQuestions[nextIndex]!);
    }
  }, [allQuestions, selectQuestion, selectedIndex]);

  const previousQuestion = useCallback(() => {
    if (allQuestions.length === 0) return;
    const nextIndex = selectedIndex < 0 ? 0 : selectedIndex - 1;
    if (nextIndex >= 0) {
      selectQuestion(allQuestions[nextIndex]!);
    }
  }, [allQuestions, selectQuestion, selectedIndex]);

  const setDifficulty = useCallback(
    (nextDifficulty: DifficultyFilter | null) => {
      updateSearch((params) => {
        if (nextDifficulty) {
          params.set('difficulty', nextDifficulty);
        } else {
          params.delete('difficulty');
        }
      });
    },
    [updateSearch]
  );

  const setBookmarkedOnly = useCallback(
    (next: boolean) => {
      updateSearch((params) => {
        if (next) {
          params.set('bookmarked', '1');
        } else {
          params.delete('bookmarked');
        }
      });
    },
    [updateSearch]
  );

  return {
    domain,
    domainOption,
    sections,
    sectionsLoading,
    sectionsError,
    topics,
    topicsLoading: topicsLoadingFor === activeSectionId && topicsLoadingFor !== null,
    topicsError,
    activeSectionId,
    activeSection,
    activeTopicId,
    activeTopic,
    topicDetails,
    topicLoading: topicLoadingFor === activeTopicId && topicLoadingFor !== null,
    topicError,
    allQuestions,
    questions: allQuestions,
    filteredQuestions,
    difficulty,
    bookmarkedOnly,
    bookmarkedQuestionIds,
    setBookmarkedOnly,
    selectedQuestion,
    selectedIndex,
    selectedTopicNumericId,
    selectedCategoryId,
    selectedQuestionTopicId,
    selectSection,
    selectTopic,
    selectQuestion,
    nextQuestion,
    previousQuestion,
    setDifficulty,
    retrySections: () => setSectionsAttempt((attempt) => attempt + 1),
    retryTopics: () => setTopicsAttempt((attempt) => attempt + 1),
    retryTopic: () => setTopicAttempt((attempt) => attempt + 1),
  };
}
