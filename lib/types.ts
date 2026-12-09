// lib/types.ts -- the TypeScript types shared across the app. They describe
// the shape of the data the screens use; app/page.tsx maps database rows
// (snake_case columns, see supabase/schema.sql) into these types.

/* ============================================================
   TYPES
   ============================================================ */
// Every screen id. app/page.tsx renders the screen whose id is in state, and
// go("cards") switches screens, so a typo in an id is a compile-time error.
export type S = "onboard"|"home"|"cards"|"add-card"|"card-detail"|"chat"|"travel"|"goals"|"split"|"perks"|"settings"|"lifestyle"|"ai-recommender"|"analytics"|"notifications"|"compare"|"edit-profile"|"privacy"|"referral"|"about"|"card-strategy"|"debt-planner"|"net-worth"|"achievements"|"help"|"privacy-policy"|"terms"|"tools"|"credit-optimizer"|"skills-advisor";
// Pop-up notification messages (components/ui.tsx).
export type ToastType = "success"|"error"|"info"|"warning";
export interface Toast { id: string; message: string; type: ToastType; }

// Answers from onboarding. Numbers are kept as strings because they come
// straight from text inputs; screens convert them with Number() when needed.
export interface UserProfile {
  name: string; age: string; income: string;
  lifestyles: string[]; creditScore: string;
  spending: { dining:string; groceries:string; travel:string; gas:string; shopping:string; other:string; };
  goal: string;
  budgetCaps?: { dining:string; groceries:string; travel:string; gas:string; shopping:string; other:string; };
}

// One card in the user's wallet. Catalog details (rewards, fees, benefits)
// are copied from lib/data.ts when the card is added; the user supplies the
// balance, limit, due date and points.
export interface CreditCard {
  id: string; dbId: string; name: string; issuer: string;
  gradient: string; accentColor: string;
  balance: number; limit: number; minPayment: number;
  dueDate: string; points: number; apr: string;
  rewardRate: string; annualFee: number; perksValue: number;
  offers: { title:string; merchant:string; expires:string; value:string; }[];
  cashback: string; category: string;
  signupBonus: string;
  bestFor: string[];
  keyBenefits: string[];
  bestPlaces: string[];
  notGoodFor: string[];
  openedDate?: string;
  bonusTarget?: number;
  bonusDeadline?: string;
  bonusProgress?: number;
  isFrozen?: boolean;
}


// One chat bubble in the Advisor. `searched` marks answers that used web search.
export interface Msg { role:"user"|"ai"; text:string; id:number; searched?:boolean; }
// A savings or payoff goal (Goals screen).
export interface Goal { id:string; emoji:string; title:string; target:number; current:number; unit:"$"|"%"|"pts"; color:string; due:string; tips:string[]; }
// A shared bill in the Split screen.
export interface Bill { id:number; name:string; emoji:string; amount:number; people:string[]; date:string; done:boolean; card:string; pts:number; }
// An asset in the net worth tracker.
export interface Asset { id:string; name:string; value:number; }
// A logged purchase (Insights screen). `date` is "YYYY-MM-DD".
export interface Txn { id:string; cat:string; amount:number; desc:string; card:string; date:string; }
// A card application, for the 5/24 tracker.
export interface CardApplication { id:string; issuer:string; date:string; }
