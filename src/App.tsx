import { ProductDemo } from './components/ProductDemo';
import { ShopifyAppInstall } from './components/ShopifyAppInstall';
import { SuccessPage } from './components/SuccessPage';

function App() {
  const path = window.location.pathname;
  const searchParams = new URLSearchParams(window.location.search);
  const isSuccess = searchParams.has('shop') && path === '/success';

  if (isSuccess) {
    return <SuccessPage />;
  }

  if (path === '/install' || path === '/') {
    return <ShopifyAppInstall />;
  }

  if (path === '/demo') {
    return <ProductDemo />;
  }

  return <ShopifyAppInstall />;
}

export default App;
