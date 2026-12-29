const GA_ID = 'G-5TXJEXXJPD';

// Só em produção. As trocas de página (router em history) são contadas pela
// medição aprimorada do GA4, então não há page_view manual aqui.
export default function startAnalytics() {
  if (process.env.NODE_ENV !== 'production') {
    return;
  }

  const w = window as any;
  w.dataLayer = w.dataLayer || [];
  // O gtag.js só lê o objeto "arguments", não um array.
  function gtag(..._args: any[]) {
    w.dataLayer.push(arguments);
  }
  gtag('js', new Date());
  gtag('config', GA_ID);

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
}
