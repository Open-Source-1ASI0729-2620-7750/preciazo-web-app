export const environment = {
  production: false,
  apiBaseUrl:
    (typeof window !== 'undefined' && (window as unknown as { __PRECIAZO_API_URL__?: string }).__PRECIAZO_API_URL__) ||
    (typeof window !== 'undefined' && window.location.hostname === 'localhost'
      ? 'http://localhost:8080/api/v1'
      : 'https://preciazo-web-services-dubhfubzcmb9b3dq.westus3-01.azurewebsites.net/api/v1'),
};
