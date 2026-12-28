export interface NavLinkItem {
  readonly label: string;
  readonly to: string;
}

export interface HelpMenuItem {
  readonly label: string;
  readonly description: string;
  readonly to: string;
}

export interface FooterGroup {
  readonly heading: string;
  readonly links: readonly NavLinkItem[];
}

export interface FaqEntry {
  readonly id: string;
  readonly category: string;
  readonly question: string;
  readonly answer: string;
}
