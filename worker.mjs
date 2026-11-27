const domains = new Set(['amazon.com.br', 'amazon.com']);
const stars = ['one_star', 'two_star', 'three_star', 'four_star', 'five_star'];
const numeric = value => typeof value === 'number' && Number.isFinite(value) ? value : null;
const json = (data, status = 200) => Response.json(data, {status, headers: {'Cache-Control': 'no-store'}});

export default {
  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (path === '/' && request.method === 'GET') {
      return new Response(HTML, {headers: {'Content-Type': 'text/html; charset=utf-8'}});
    }
    if (path !== '/api' || request.method !== 'POST') return new Response(null, {status: 404});
    const input = await request.json().catch(() => null);
    if (!input || !domains.has(input.store) || typeof input.key !== 'string' || !input.key || input.key.length > 256) {
      return json({error: 'Confira a loja e informe uma chave da Rainforest API.'}, 400);
    }

    const params = new URLSearchParams({api_key: input.key, amazon_domain: input.store});
    const productRequest = typeof input.asin === 'string' && /^[A-Z0-9]{10}$/.test(input.asin);
    const reviewRequest = input.type === 'reviews';
    if (reviewRequest && (!productRequest || !Number.isSafeInteger(input.page) || input.page < 1 ||
      !Number.isInteger(input.star) || input.star < 0 || input.star > 5)) {
      return json({error: 'Parâmetros de avaliações inválidos.'}, 400);
    }
    if (productRequest) {
      params.set('type', reviewRequest ? 'reviews' : 'product');
      if (reviewRequest) {
        params.set('page', String(input.page));
        if (input.star) params.set('review_stars', stars[input.star - 1]);
      }
      params.set('asin', input.asin);
    } else {
      if (typeof input.query !== 'string' || !input.query.trim() || input.query.length > 200 || !Number.isSafeInteger(input.page) || input.page < 1) {
        return json({error: 'Informe uma palavra-chave válida.'}, 400);
      }
      params.set('type', 'search');
      params.set('search_term', input.query);
      params.set('category_id', input.store === 'amazon.com.br' ? '6740748011' : '283155');
      params.set('page', String(input.page));
    }

    try {
      const response = await fetch('https://api.rainforestapi.com/request?' + params, {signal: AbortSignal.timeout(45000)});
      const data = await response.json();
      if (!response.ok || data.request_info?.success === false) {
        return json({error: 'A Rainforest API recusou a consulta. Confira a chave, o saldo de créditos e os limites da conta.'}, 502);
      }
      if (reviewRequest) {
        if (!Array.isArray(data.reviews) && !data.summary && !data.product) {
          return json({error: 'Avaliações indisponíveis para este livro.'}, 502);
        }
        const reviews = (data.reviews ?? []).map(review => ({
          id: review.id,
          title: review.title,
          body: review.body,
          rating: numeric(review.rating),
          date: review.date?.raw,
        }));
        const max = data.pagination?.total_pages;
        return json({reviews, more: Number.isFinite(max) ? input.page < max : Boolean(data.pagination?.next_page_link)});
      }
      if (productRequest) {
        const product = data.product;
        if (!product) return json({error: 'Distribuição indisponível.'}, 502);
        const breakdown = {};
        stars.forEach((name, index) => {
          const count = numeric(product.rating_breakdown?.[name]?.count);
          if (count !== null) breakdown[index + 1] = count;
        });
        return json({breakdown, ...(numeric(product.rating) === null ? {} : {rating: product.rating}),
          ...(numeric(product.ratings_total) === null ? {} : {total: product.ratings_total})});
      }

      const results = Array.isArray(data.search_results) ? data.search_results : [];
      const books = results.filter(item => !item.is_sponsored && /^[A-Z0-9]{10}$/.test(item.asin ?? '') && typeof item.title === 'string')
        .map(item => ({asin: item.asin, title: item.title, rating: numeric(item.rating), total: numeric(item.ratings_total),
          image: /^https:\/\/[^/]+\.media-amazon\.com\//i.test(item.image ?? '') ? item.image : null}));
      const max = data.pagination?.total_pages;
      return json({books, more: typeof max === 'number' ? input.page < max : Boolean(data.pagination?.next_page_link)});
    } catch {
      return json({error: 'O serviço de busca está indisponível. Tente novamente.'}, 502);
    }
  }
};
