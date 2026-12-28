export const TEAM_IDS = ['lg', 'kt', 'ssg', 'nc', 'doosan', 'kia', 'lotte', 'samsung', 'hanwha', 'kiwoom'] as const;
export type TeamId = (typeof TEAM_IDS)[number];

export const TEAM_NAMES: Record<TeamId, string> = {
  lg: 'LG 트윈스',
  kt: 'KT 위즈',
  ssg: 'SSG 랜더스',
  nc: 'NC 다이노스',
  doosan: '두산 베어스',
  kia: 'KIA 타이거즈',
  lotte: '롯데 자이언츠',
  samsung: '삼성 라이온즈',
  hanwha: '한화 이글스',
  kiwoom: '키움 히어로즈',
};

export const isTeamId = (value: unknown): value is TeamId => (TEAM_IDS as readonly unknown[]).includes(value);

export const TEAM_SHORT: Record<TeamId, string> = {
  lg: 'LG', kt: 'KT', ssg: 'SSG', nc: 'NC', doosan: '두산', kia: 'KIA', lotte: '롯데', samsung: '삼성', hanwha: '한화', kiwoom: '키움',
};
