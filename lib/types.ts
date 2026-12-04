/* ============================================================
   TYPES
   ============================================================ */
export type S = "onboard"|"home"|"cards"|"add-card"|"card-detail"|"chat"|"travel"|"goals"|"split"|"perks"|"settings"|"lifestyle"|"ai-recommender"|"analytics"|"notifications"|"compare"|"edit-profile"|"privacy"|"referral"|"about"|"card-strategy"|"debt-planner"|"net-worth"|"achievements"|"help"|"privacy-policy"|"terms"|"tools"|"credit-optimizer"|"skills-advisor";
export type ToastType = "success"|"error"|"info"|"warning";
export interface Toast { id: string; message: string; type: ToastType; }

export interface UserProfile {
  name: string; age: string; income: string;
  lifestyles: string[]; creditScore: string;
  spending: { dining:string; groceries:string; travel:string; gas:string; shopping:string; other:string; };
  goal: string;
  budgetCaps?: { dining:string; groceries:string; travel:string; gas:string; shopping:string; other:string; };
}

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


export interface Msg { role:"user"|"ai"; text:string; id:number; searched?:boolean; }
export interface Goal { id:string; emoji:string; title:string; target:number; current:number; unit:"$"|"%"|"pts"; color:string; due:string; tips:string[]; }
export interface Bill { id:number; name:string; emoji:string; amount:number; people:string[]; date:string; done:boolean; card:string; pts:number; }
export interface Asset { id:string; name:string; value:number; }
export interface Txn { id:string; cat:string; amount:number; desc:string; card:string; date:string; }
export interface CardApplication { id:string; issuer:string; date:string; }
