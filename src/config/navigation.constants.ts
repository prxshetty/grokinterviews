import { DOMAIN_OPTIONS } from './domain.constants';

export interface NavTopic {
  id: string;
  label: string;
  abbreviation: string;
}

export const MAIN_NAV_TOPICS: NavTopic[] = DOMAIN_OPTIONS.map(domain => ({
  id: domain.id,
  label: domain.label,
  abbreviation: domain.label.split(' ').map(word => word[0]).join('').toUpperCase()
}));

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  {
    id: 'topics',
    label: 'Topics',
    href: '/topics'
  },
  {
    id: 'voice',
    label: 'Voice',
    href: '/voice'
  },

  {
    id: 'about',
    label: 'About',
    href: '/about'
  }
]