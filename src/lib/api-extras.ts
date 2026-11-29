import type { ServicePlan, Store } from '@emporly/emporly-js';

// Fields the API sends that the installed SDK types do not list yet; delete this file once the SDK has them.
export type StoreWithExtras = Store & { assistant_enabled?: boolean };

export type ServicePlanWithExtras = ServicePlan & {
    subscribe_url?: string | null;
};

export function assistantEnabled(store: Store | null): boolean {
    return (store as StoreWithExtras | null)?.assistant_enabled === true;
}

export function planSubscribeUrl(plan: ServicePlan): string | null {
    return (plan as ServicePlanWithExtras).subscribe_url ?? null;
}
