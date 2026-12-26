import { HttpTypes } from "@medusajs/types"

import { getI18n } from "@lib/i18n/server"
import { convertToLocale } from "@lib/util/money"
import { formatDate } from "@modules/account/lib"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: HttpTypes.StoreOrder[] | null
}

const Overview = async ({ customer, orders }: OverviewProps) => {
  const { t, lang } = await getI18n()
  const o = t.account.overview

  return (
    <div data-testid="overview-page-wrapper" className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1
          className="text-2xl font-semibold text-canari"
          data-testid="welcome-message"
          data-value={customer?.first_name}
        >
          {t.account.hello(customer?.first_name ?? "")}
        </h1>
        <p className="text-sm text-nuit/70">
          {t.account.signedInAs}{" "}
          <span className="font-semibold" data-testid="customer-email" data-value={customer?.email}>
            {customer?.email}
          </span>
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <LocalizedClientLink href="/account/profile" className="rounded-3xl bg-white p-5">
          <p className="text-sm text-nuit/60">{o.profile}</p>
          <p className="mt-1 text-3xl font-semibold text-canari">
            <span data-testid="customer-profile-completion" data-value={getProfileCompletion(customer)}>
              {getProfileCompletion(customer)}%
            </span>{" "}
            <span className="text-sm font-normal text-nuit/60">{o.completed}</span>
          </p>
        </LocalizedClientLink>
        <LocalizedClientLink href="/account/addresses" className="rounded-3xl bg-white p-5">
          <p className="text-sm text-nuit/60">{o.addresses}</p>
          <p className="mt-1 text-3xl font-semibold text-canari">
            <span data-testid="addresses-count" data-value={customer?.addresses?.length || 0}>
              {customer?.addresses?.length || 0}
            </span>{" "}
            <span className="text-sm font-normal text-nuit/60">{o.saved}</span>
          </p>
        </LocalizedClientLink>
      </div>

      <section className="rounded-3xl bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold text-canari">{o.recentOrders}</h2>
        {orders && orders.length > 0 ? (
          <ul className="divide-y divide-canari/10" data-testid="orders-wrapper">
            {orders.slice(0, 5).map((order) => (
              <li key={order.id} data-testid="order-wrapper" data-value={order.id}>
                <LocalizedClientLink
                  href={`/account/orders/details/${order.id}`}
                  className="flex items-center justify-between gap-4 py-3 text-sm hover:text-canari"
                >
                  <span className="font-semibold" data-testid="order-id" data-value={order.display_id}>
                    {t.account.orders.number(order.display_id ?? "")}
                  </span>
                  <span className="text-nuit/60" data-testid="order-created-date">
                    {formatDate(order.created_at, lang)}
                  </span>
                  <span className="font-semibold whitespace-nowrap" data-testid="order-amount">
                    {convertToLocale({ amount: order.total, currency_code: order.currency_code })}
                  </span>
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-nuit/60" data-testid="no-orders-message">
            {o.noOrders}
          </p>
        )}
        {orders && orders.length > 0 && (
          <LocalizedClientLink
            href="/account/orders"
            className="mt-4 inline-block text-sm font-semibold text-canari hover:underline"
          >
            {o.seeAll}
          </LocalizedClientLink>
        )}
      </section>
    </div>
  )
}

/** Email, nom complet, téléphone et au moins une adresse enregistrée. */
const getProfileCompletion = (customer: HttpTypes.StoreCustomer | null) => {
  if (!customer) return 0
  const checks = [
    !!customer.email,
    !!(customer.first_name && customer.last_name),
    !!customer.phone,
    (customer.addresses?.length ?? 0) > 0,
  ]
  return (checks.filter(Boolean).length / checks.length) * 100
}

export default Overview
