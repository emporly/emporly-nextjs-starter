import type { ServicePlan } from '@emporly/emporly-js';
import { Check, Repeat } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { planSubscribeUrl } from '@/lib/api-extras';
import { formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { Price } from './price';

function paymentCount(count: number): string {
    return count === 1 ? '1 payment' : `${count} payments`;
}

function PlanTerms({ plan, locale }: { plan: ServicePlan; locale: string }) {
    const price = formatMoney(plan.price.amount, plan.price.currency, locale);

    return (
        <ul className="space-y-1.5 text-sm text-muted-foreground">
            <li>
                Renews automatically {plan.interval_label}
                {plan.max_cycles
                    ? `, for up to ${paymentCount(plan.max_cycles)} in all`
                    : ' until you cancel'}
                .
            </li>
            {plan.trial_days > 0 && (
                <li>
                    Free for {plan.trial_days}{' '}
                    {plan.trial_days === 1 ? 'day' : 'days'}, then {price}{' '}
                    {plan.interval_label}. Cancel before the trial ends and you
                    pay nothing.
                </li>
            )}
            {Number(plan.setup_fee.amount) > 0 && (
                <li>
                    Plus a one-off setup fee of{' '}
                    {formatMoney(
                        plan.setup_fee.amount,
                        plan.setup_fee.currency,
                        locale,
                    )}{' '}
                    with the first payment.
                </li>
            )}
            {plan.min_cycles && (
                <li>
                    Minimum term: {paymentCount(plan.min_cycles)}. A cancel
                    takes effect once they are paid.
                </li>
            )}
            {plan.cancel_policy && (
                <li>
                    {plan.cancel_policy.charAt(0).toUpperCase() +
                        plan.cancel_policy.slice(1)}
                </li>
            )}
        </ul>
    );
}

function PlanCard({ plan, locale }: { plan: ServicePlan; locale: string }) {
    const subscribeUrl = planSubscribeUrl(plan);

    return (
        <li
            className={cn(
                'relative flex flex-col gap-4 rounded-xl border bg-card p-5',
                plan.highlighted && 'border-primary ring-1 ring-primary',
            )}
        >
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 space-y-1">
                    <h3 className="text-base font-semibold">{plan.name}</h3>
                    {plan.description && (
                        <p className="text-sm text-muted-foreground">
                            {plan.description}
                        </p>
                    )}
                </div>
                <div className="flex flex-wrap gap-1">
                    {plan.highlighted && <Badge>Recommended</Badge>}
                    {plan.trial_days > 0 && (
                        <Badge variant="info">
                            {plan.trial_days}-day free trial
                        </Badge>
                    )}
                </div>
            </div>

            <Price
                money={plan.price}
                per={plan.per_label}
                locale={locale}
                size="lg"
            />

            {plan.features.length > 0 && (
                <ul className="space-y-1.5 text-sm">
                    {plan.features.map((feature, index) => (
                        <li
                            key={`${feature}-${index}`}
                            className="flex items-start gap-2"
                        >
                            <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                            <span>{feature}</span>
                        </li>
                    ))}
                </ul>
            )}

            <PlanTerms plan={plan} locale={locale} />

            {subscribeUrl ? (
                <Button
                    asChild
                    size="lg"
                    variant={plan.highlighted ? 'default' : 'outline'}
                    className="mt-auto h-12 w-full rounded-full text-base"
                >
                    <a href={subscribeUrl}>
                        <Repeat />
                        {plan.trial_days > 0
                            ? 'Start free trial'
                            : `Subscribe to ${plan.name}`}
                    </a>
                </Button>
            ) : (
                <p className="mt-auto text-sm text-muted-foreground">
                    Subscribing online is not open for this plan yet. Message
                    the store to sign up.
                </p>
            )}
        </li>
    );
}

export function PlanCards({
    plans,
    locale,
}: {
    plans: ServicePlan[];
    locale: string;
}) {
    return (
        <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
                {plans.length > 1 ? 'Choose a plan. ' : ''}
                Billed every period on your card until you cancel. Cancel any
                time from My subscriptions in your account.
            </p>
            <ul className="grid gap-4">
                {plans.map((plan) => (
                    <PlanCard key={plan.id} plan={plan} locale={locale} />
                ))}
            </ul>
        </div>
    );
}
