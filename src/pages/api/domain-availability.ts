import type { APIRoute } from 'astro'

const nameComApiBaseUrl = 'https://api.name.com/core/v1'
const maximumDomainsPerRequest = 50

export const prerender = false

export const POST: APIRoute = async ({ request }) => {
  let body: unknown

  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Request body must be valid JSON.' }, { status: 400 })
  }

  if (
    typeof body !== 'object' ||
    body === null ||
    !('domainNames' in body) ||
    !Array.isArray(body.domainNames) ||
    body.domainNames.length === 0 ||
    body.domainNames.length > maximumDomainsPerRequest ||
    !body.domainNames.every(
      (domain): domain is string =>
        typeof domain === 'string' &&
        domain.length <= 253 &&
        /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(domain),
    )
  ) {
    return Response.json(
      { error: `Provide between 1 and ${maximumDomainsPerRequest} valid domain names.` },
      { status: 400 },
    )
  }

  const username = process.env.NAMECOM_USERNAME ?? import.meta.env.NAMECOM_USERNAME
  const apiToken = process.env.NAMECOM_API_TOKEN ?? import.meta.env.NAMECOM_API_TOKEN

  if (!username || !apiToken) {
    return Response.json({ error: 'Name.com API credentials are not configured.' }, { status: 500 })
  }

  const authorization = Buffer.from(`${username}:${apiToken}`).toString('base64')

  try {
    const nameComResponse = await fetch(`${nameComApiBaseUrl}/domains:checkAvailability`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authorization}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ domainNames: body.domainNames, purchaseType: 'registration' }),
      signal: AbortSignal.timeout(12_000),
    })

    const responseBody: unknown = await nameComResponse.json()

    if (!nameComResponse.ok) {
      return Response.json(
        { error: 'Name.com could not check these domains.' },
        { status: nameComResponse.status >= 500 ? 502 : nameComResponse.status },
      )
    }

    const results =
      typeof responseBody === 'object' && responseBody !== null && 'results' in responseBody &&
      Array.isArray(responseBody.results)
        ? responseBody.results
        : []

    const resultsWithPricing = await Promise.all(results.map(async (result: unknown) => {
      if (typeof result !== 'object' || result === null || !('domainName' in result)) return result
      const domainName = result.domainName
      if (typeof domainName !== 'string' || !('purchasable' in result) || result.purchasable !== true) return result

      const pricingResponse = await fetch(
        `${nameComApiBaseUrl}/domains/${encodeURIComponent(domainName)}:getPricing?years=1`,
        { headers: { Authorization: `Basic ${authorization}` }, signal: AbortSignal.timeout(12_000) },
      )
      if (!pricingResponse.ok) return result
      const pricingBody: unknown = await pricingResponse.json()
      return { ...result, pricing: pricingBody }
    }))

    return Response.json({ results: resultsWithPricing }, {
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch {
    return Response.json({ error: 'Could not reach Name.com. Try again.' }, { status: 502 })
  }
}
