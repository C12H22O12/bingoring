import { t } from '../locales';

export const TEAM_IDS = ['lg', 'kt', 'ssg', 'nc', 'doosan', 'kia', 'lotte', 'samsung', 'hanwha', 'kiwoom'] as const;
export type TeamId = (typeof TEAM_IDS)[number];

export const isTeamId = (value: unknown): value is TeamId => (TEAM_IDS as readonly unknown[]).includes(value);

export const teamName = (id: TeamId) => t(`teamName.${id}`);
export const teamShort = (id: TeamId) => t(`teamShort.${id}`);
