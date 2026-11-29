export const environment = {
  production: false,
  platformProviderApiBaseUrl:
    (typeof window !== 'undefined' && (window as unknown as { __PRECIAZO_API_URL__?: string }).__PRECIAZO_API_URL__) ||
    (typeof window !== 'undefined' && window.location.hostname === 'localhost'
      ? 'http://localhost:8080/api/v1'
      : 'https://preciazo-platform-api.azurewebsites.net/api/v1'),
  platformProviderSignInEndpointPath: '/authentication/sign-in',
  platformProviderSignUpEndpointPath: '/authentication/sign-up',
  platformProviderShoppingListsEndpointPath: '/shopping-lists',
};